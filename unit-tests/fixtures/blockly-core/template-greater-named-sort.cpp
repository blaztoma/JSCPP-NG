#include <iostream>
#include <functional>
#include <algorithm>
#include <vector>
using namespace std;

int main(){vector<int> a={1,3,2};greater<int> bigger;stable_sort(a.begin(),a.end(),bigger);cout<<a[0];return 0;}
