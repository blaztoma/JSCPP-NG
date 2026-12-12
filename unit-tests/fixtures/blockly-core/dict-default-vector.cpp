#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

int main(){map<string,vector<int>> a;a["x"].push_back(4);cout<<a["x"][0];return 0;}
